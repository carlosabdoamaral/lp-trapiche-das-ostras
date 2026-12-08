// Tipos do DOM para os componentes .vue (o lint de .vue não conhece os globais de tipo do DOM).
// Usados só como tipo: nada aqui roda no pré-render em Node.
export type El = HTMLElement
export type Ancora = HTMLAnchorElement
export type Detalhes = HTMLDetailsElement
export type No = Node
export type Elemento = Element
export type EventoMouse = MouseEvent
export type EventoFoco = FocusEvent
export type ObservadorTamanho = ResizeObserver
export type Evento = Event
export type ConsultaMidia = MediaQueryList
export type EventoMidia = MediaQueryListEvent
