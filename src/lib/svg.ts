/** Équivalent web de <SvgXml width="100%" height="100%" preserveAspectRatio="xMidYMax meet"> : réécrit la balise <svg> racine. */
export function fitSvg(xml: string, preserve = 'xMidYMax meet'): string {
  return xml.replace(/<svg\b([^>]*)>/i, (_m, attrs: string) => {
    const cleaned = attrs
      .replace(/\s(width|height|preserveAspectRatio)\s*=\s*("[^"]*"|'[^']*')/gi, '');
    return `<svg${cleaned} width="100%" height="100%" preserveAspectRatio="${preserve}">`;
  });
}
