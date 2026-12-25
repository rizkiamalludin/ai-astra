export type ToolPermission = "read" | "write" | "external";

export type OrionTool<Input = unknown, Output = unknown> = {
  name: string;
  description: string;
  permission: ToolPermission;
  inputSchema: (value: unknown) => Input;
  execute: (input: Input) => Promise<Output>;
};

export class ToolRegistry {
  private readonly tools = new Map<string, OrionTool>();

  register(tool: OrionTool): void {
    if (this.tools.has(tool.name)) {
      throw new Error(`Tool "${tool.name}" sudah terdaftar.`);
    }
    this.tools.set(tool.name, tool);
  }

  get(name: string): OrionTool | undefined {
    return this.tools.get(name);
  }

  list(): Array<Pick<OrionTool, "name" | "description" | "permission">> {
    return Array.from(this.tools.values(), ({ name, description, permission }) => ({
      name,
      description,
      permission,
    }));
  }
}

export const orionTools = new ToolRegistry();
