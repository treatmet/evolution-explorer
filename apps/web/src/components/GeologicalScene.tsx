import type { PhyloNode } from '@evo-tree/domain';
import { GEOLOGICAL_ERAS, getNodeAge, getNodeEra } from './geologicalTime';

export function GeologicalBackdrop({ eraId }: { eraId: string }) {
  const ocean = eraId === 'archean' || eraId === 'proterozoic';
  const forest = eraId === 'paleozoic' || eraId === 'mesozoic';
  return (
    <div className={`geological-backdrop scene-${eraId}`} aria-hidden="true">
      <div className="scene-light" />
      <svg className="scene-landscape" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice">
        <circle className="scene-sun" cx="1080" cy="290" r="100" />
        <path className="scene-distant" d="M0 610 Q120 520 250 585 T510 550 T760 590 T1050 520 T1440 585 V900 H0Z" />
        {eraId === 'hadean' ? (
          <g>
            <path className="scene-mountain" d="M0 800 180 650 310 695 475 385 530 390 720 730 950 590 1120 710 1300 480 1440 660 V900 H0Z" />
            <path className="scene-lava" d="m475 385 26 50-15 80 40 65-8 85 65 125-25-132 15-75-43-78 1-85-1-30Z" />
            <path className="scene-mist" d="M400 370 Q330 290 455 260 T550 140 Q680 230 580 280 T540 380Z" />
          </g>
        ) : ocean ? (
          <g>
            <path className="scene-water" d="M0 650 Q350 615 720 660 T1440 640 V900 H0Z" />
            {[700, 735, 790, 855].map((y) => (
              <path key={y} className="scene-wave" d={`M0 ${y} Q180 ${y - 22} 360 ${y} T720 ${y} T1080 ${y} T1440 ${y}`} />
            ))}
            <path className="scene-foreground" d="M0 900 V820 Q50 705 100 800 Q140 660 210 800 Q255 720 300 900Z M1060 900 Q1100 770 1150 830 Q1190 720 1260 800 Q1360 650 1440 790 V900Z" />
            {eraId === 'proterozoic' ? (
              <g className="scene-organisms" fill="none" stroke="currentColor" strokeWidth="2">
                <ellipse cx="150" cy="575" rx="24" ry="42" transform="rotate(-25 150 575)" />
                <ellipse cx="1260" cy="630" rx="40" ry="18" transform="rotate(20 1260 630)" />
                <circle cx="1180" cy="470" r="12" />
                <circle cx="200" cy="460" r="7" />
              </g>
            ) : null}
          </g>
        ) : forest ? (
          <g className="scene-forest">
            {[30, 130, 260, 1130, 1250, 1390].map((x, index) => (
              <g key={x} transform={`translate(${x} ${590 + (index % 3) * 65}) scale(${1 + (index % 2) * 0.3})`}>
                <path className="scene-trunk" d="M-5 220 -3 0 H3 L7 220Z" />
                {eraId === 'mesozoic' ? (
                  <path d="M0-140-60-25 H-35 L-85 45 H-48 L-105 115 H105 L48 45 H85 L35-25 H60Z" />
                ) : (
                  <g fill="none" stroke="currentColor" strokeWidth="12" strokeLinecap="round">
                    <path d="M0 20 Q-35-65-100-35 M0 20 Q35-65 100-35 M0 20 Q-60-10-110 30 M0 20 Q60-10 110 30 M0 20 Q0-65 25-90" />
                  </g>
                )}
              </g>
            ))}
          </g>
        ) : eraId === 'cenozoic' ? (
          <g>
            <path className="scene-meadow" d="M0 740 Q250 615 550 755 T1100 700 T1440 760 V900 H0Z" />
            <path className="scene-trunk" d="m175 850 8-240 12 4 12 236Z" />
            <path className="scene-forest" d="M65 620 Q35 555 130 560 Q145 485 210 545 Q300 515 330 590 Q345 655 245 640 Q145 675 65 620Z" />
            <path className="scene-grass" d="m35 900-15-90 25 50 12-110 10 105 30-70-16 115 M1240 900l-20-110 30 70 15-130 12 130 35-85-17 125" />
          </g>
        ) : null}
        <path className="scene-ground" d="M0 870 Q240 810 490 870 T990 850 T1440 860 V900 H0Z" />
      </svg>
      <div className="scene-vignette" />
    </div>
  );
}

export function GeologicalTimeline({ node, inGame }: { node: PhyloNode | null; inGame: boolean }) {
  const era = getNodeEra(node);
  return (
    <section className="geological-timeline" aria-label="Geological time">
      <div className="timeline-heading">
        <span>Geological time <span className="timeline-unit">/ million years ago</span></span>
        <span className="timeline-current" aria-live="polite">
          {inGame ? era ? `${era.name} / ${getNodeAge(node) === 0 ? 'Present day' : `${getNodeAge(node)} Ma`}` : 'Selected lineage age unresolved' : '4.6 billion years of life'}
        </span>
      </div>
      <div className="timeline-track">
        {GEOLOGICAL_ERAS.map((item) => (
          <div
            key={item.id}
            className={`timeline-era era-${item.id}${inGame && era?.id === item.id ? ' selected' : ''}`}
            aria-current={inGame && era?.id === item.id ? 'true' : undefined}
            title={`${item.name}: ${item.start.toLocaleString('en-US')} to ${item.end} Ma`}
          >
            <span>{item.name}</span>
            <small>{item.start.toLocaleString('en-US')}</small>
          </div>
        ))}
        <small className="timeline-now">0</small>
      </div>
    </section>
  );
}
