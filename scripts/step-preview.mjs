import { readFile, writeFile } from "node:fs/promises";

let importer;
const maxTriangles = 14000;

export async function buildStepPreview(source, destination) {
  importer ??= import("occt-import-js").then(({ default: createImporter }) => createImporter());
  const occt = await importer;
  const bytes = await readFile(source);
  const triangulate = (linearDeflection, angularDeflection) => {
    const result = occt.ReadStepFile(bytes, { linearDeflectionType: "bounding_box_ratio", linearDeflection, angularDeflection });
    return result.success ? result.meshes.filter(mesh => mesh.index.array.length && mesh.attributes.position.array.length) : [];
  };
  const count = meshes => meshes.reduce((sum, mesh) => sum + mesh.index.array.length / 3, 0);
  let meshes = triangulate(0.003, 0.5);
  if (count(meshes) > maxTriangles) meshes = triangulate(0.02, 1.3);
  const triangleCount = count(meshes);
  if (!triangleCount) return false;

  const stride = Math.max(1, Math.ceil(triangleCount / maxTriangles));
  const output = Buffer.alloc(84 + 50 * Math.ceil(triangleCount / stride));
  output.write("STEP surface preview");
  let cursor = 84;
  let index = 0;
  for (const mesh of meshes) {
    const { array: indices } = mesh.index;
    const { array: positions } = mesh.attributes.position;
    for (let triangle = 0; triangle < indices.length; triangle += 3, index++) {
      if (index % stride !== 0) continue;
      for (let corner = 0; corner < 3; corner++) {
        const vertex = indices[triangle + corner] * 3;
        for (let axis = 0; axis < 3; axis++) {
          output.writeFloatLE(positions[vertex + axis], cursor + 12 + 12 * corner + 4 * axis);
        }
      }
      cursor += 50;
    }
  }
  output.writeUInt32LE((cursor - 84) / 50, 80);
  await writeFile(destination, output.subarray(0, cursor));
  return true;
}
