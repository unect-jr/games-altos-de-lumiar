// Menor caminho na grade (BFS em 4 direções), sem React e sem estado.
import type { Direcao } from "./engine";

type Casa = { x: number; y: number };

const PASSOS: { direcao: Direcao; dx: number; dy: number }[] = [
  { direcao: "cima", dx: 0, dy: -1 },
  { direcao: "baixo", dx: 0, dy: 1 },
  { direcao: "esquerda", dx: -1, dy: 0 },
  { direcao: "direita", dx: 1, dy: 0 },
];

/**
 * Direções do menor caminho de `de` até `ate`, só por casas andáveis.
 * Retorna `[]` se já está lá e `null` se não há caminho.
 */
export function menorCaminho(
  de: Casa,
  ate: Casa,
  largura: number,
  altura: number,
  andavel: (x: number, y: number) => boolean,
): Direcao[] | null {
  if (de.x === ate.x && de.y === ate.y) return [];
  if (!andavel(ate.x, ate.y)) return null;

  const indice = (x: number, y: number) => y * largura + x;
  // De onde veio cada casa (-1 = não visitada) e com qual direção.
  const veioDe = new Int32Array(largura * altura).fill(-1);
  const direcaoUsada: Direcao[] = [];
  const inicio = indice(de.x, de.y);
  const fim = indice(ate.x, ate.y);
  veioDe[inicio] = inicio;
  const fila = [inicio];

  for (let i = 0; i < fila.length; i++) {
    const atual = fila[i];
    if (atual === fim) break;
    const x = atual % largura;
    const y = Math.floor(atual / largura);
    for (const { direcao, dx, dy } of PASSOS) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= largura || ny >= altura) continue;
      const vizinho = indice(nx, ny);
      if (veioDe[vizinho] !== -1 || !andavel(nx, ny)) continue;
      veioDe[vizinho] = atual;
      direcaoUsada[vizinho] = direcao;
      fila.push(vizinho);
    }
  }

  if (veioDe[fim] === -1) return null;
  const caminho: Direcao[] = [];
  for (let casa = fim; casa !== inicio; casa = veioDe[casa]) caminho.push(direcaoUsada[casa]);
  return caminho.reverse();
}
