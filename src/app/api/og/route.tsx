import fs from 'node:fs';
import path from 'node:path';
import { ImageResponse } from 'next/og';

// Built once, at build time: a drawing error fails the build instead of
// leaving every shared link without an image.
export const dynamic = 'force-static';

const png = (file: string) =>
  `data:image/png;base64,${fs.readFileSync(path.join(process.cwd(), 'public', file)).toString('base64')}`;

const METALS = [
  ['auxg_icon.png', 'Gold'],
  ['auxs_icon.png', 'Silver'],
  ['auxpt_icon.png', 'Platinum'],
  ['auxpd_icon.png', 'Palladium'],
];

export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundImage: 'linear-gradient(135deg, #07122e 0%, #0d1b3e 60%, #162650 100%)',
          color: '#ffffff',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img src={png('auxite-wallet-logo.png')} height={150} />
        <div style={{ display: 'flex', fontSize: 44, marginTop: 36 }}>
          Gold, silver, platinum and palladium by the gram
        </div>
        <div style={{ display: 'flex', gap: 64, marginTop: 56 }}>
          {METALS.map(([file, label]) => (
            <div key={file} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
              <img src={png(file)} width={96} height={96} />
              <div style={{ display: 'flex', fontSize: 26, marginTop: 14, color: '#c3cde6' }}>{label}</div>
            </div>
          ))}
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
