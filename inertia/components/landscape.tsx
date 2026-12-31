import './landscape.css'
import type { AdversaryName } from '~/components/adversary'

export type Weather = 'evening' | 'night' | 'meadow' | 'dawn'

export function weatherOf(adversary: AdversaryName | null): Weather {
  return adversary === 'fork' ? 'dawn' : 'evening'
}

interface Props {
  weather?: Weather
  path?: boolean
  flat?: boolean
  light?: boolean
}

export default function Landscape({ weather = 'evening', path, flat, light }: Props) {
  return (
    <svg
      className={`landscape landscape--${weather} ${light ? 'landscape--light' : ''}`}
      viewBox="0 0 700 368"
      preserveAspectRatio={flat ? 'none' : 'xMidYMax slice'}
      aria-hidden="true"
    >
      {!flat && <Sun />}
      <Hills />
      {path && <PathLine d="M-20 336C80 332 180 322 300 304S560 268 720 214" />}
    </svg>
  )
}

export function Sun() {
  return <circle className="landscape__sun" cx="491" cy="80" r="38" />
}

export function Hills() {
  return (
    <>
      <path
        className="landscape__hill landscape__hill--1"
        d="M0 176.8C97.6 124.8 185 161.7 272.4 147.1C359.8 132.6 437.5 87.9 534.7 106.3C631.8 124.8 651.2 80.6 700 95.7V369H0Z"
      />
      <path
        className="landscape__hill landscape__hill--2"
        d="M233.6 302C369.5 206.4 466.7 184 549.2 154.4C631.8 124.8 660.9 139.8 700 161.7V369H233.6Z"
      />
      <path
        className="landscape__hill landscape__hill--3"
        d="M0 269C87.9 232.1 155.9 254 253 254C350.1 254 389 228.2 466.7 228.2C544.4 228.2 622.1 217.1 700 239.4V369H0Z"
      />
      <path
        className="landscape__hill landscape__hill--4"
        d="M0 335.5C126.7 302 253 346.2 369.5 324.4C486.1 302.5 602.6 302 700 331.7V369H0Z"
      />
    </>
  )
}

export function PathLine({ d }: { d: string }) {
  return (
    <>
      <path className="landscape__path-edge" d={d} />
      <path className="landscape__path" d={d} />
    </>
  )
}
