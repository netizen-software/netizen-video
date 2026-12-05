import { stat } from "node:fs/promises";
import { resolve } from "node:path";

export const findFileArgument = async (
  arguments_: string[],
): Promise<string | undefined> => {
  for (const argument of arguments_.slice(2)) {
    if (argument.startsWith("-")) {
      continue;
    }

    const filePath = resolve(argument);
    try {
      if ((await stat(filePath)).isFile()) {
        return filePath;
      }
    } catch {
      continue;
    }
  }

  return undefined;
};
