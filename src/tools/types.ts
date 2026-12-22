export interface ToolHandle {
  /** Acción principal (girar, lanzar…): también con la barra espaciadora. */
  primary?: () => void
  destroy?: () => void
}

export interface Tool {
  id: string
  name: string
  emoji: string
  title: string
  description: string
  mount: (root: HTMLElement, params: URLSearchParams) => ToolHandle
}
