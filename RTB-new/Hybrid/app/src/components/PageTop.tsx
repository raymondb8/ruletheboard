import type { ReactNode } from 'react';
import useBoard from '../world/useBoard';
import type { Scene } from '../world/inner';

export default function PageTop({ world, behind, title, children }: { world: 'coral' | 'teal' | 'orange' | 'blue' | 'green' | 'gold'; behind: Scene; title: string; children?: ReactNode }) {
  const { root, canvas } = useBoard(async () => (await import('../world/inner')).inner(world, behind));
  return (
    <div className={`world inner w-${world}`} ref={root} key={world + behind}>
      <canvas ref={canvas} className="world-canvas" aria-hidden="true" />
      <section className="stop" data-stop>
        <div className="say">
          <h1 className="big">{title}</h1>
          <div className="front">{children}</div>
        </div>
      </section>
    </div>
  );
}
