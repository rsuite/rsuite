import { portableBlock } from './portable';
export { usage } from './portable';
export async function readBlock(id: string, signal?: AbortSignal) {
  const [file, kit] = await Promise.all(
    [id, 'kit'].map(async name => {
      const response = await fetch('/react/blocks/' + name + '.tsx', { signal });
      if (!response.ok) throw Error(response.statusText);
      return response.text();
    })
  );
  return portableBlock(file, kit);
}
