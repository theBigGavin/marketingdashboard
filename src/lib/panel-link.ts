/** 面板深链: 页面地址 + `#panel-<id>` */

export function panelAnchor(panelId: string): string {
  return `panel-${panelId}`;
}

export function panelLink(panelId: string, location: { origin: string; pathname: string }): string {
  return `${location.origin}${location.pathname}#${panelAnchor(panelId)}`;
}

export function isPanelHash(hash: string, panelId: string): boolean {
  return hash === `#${panelAnchor(panelId)}`;
}
