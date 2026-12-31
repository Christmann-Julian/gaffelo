import './trompelo.css'
import cheering from '~/assets/trompelo-cheering.svg'
import crowned from '~/assets/trompelo-crowned.svg'
import explaining from '~/assets/trompelo-explaining.svg'
import surprised from '~/assets/trompelo-surprised.svg'
import thinking from '~/assets/trompelo-thinking.svg'
import victory from '~/assets/trompelo-victory.svg'
import welcome from '~/assets/trompelo-welcome.svg'

export const POSES = { cheering, crowned, explaining, surprised, thinking, victory, welcome }
export type Pose = keyof typeof POSES

export default function Trompelo({ pose }: { pose: Pose }) {
  return <img className="trompelo" src={POSES[pose]} alt="" />
}

interface SpeechProps {
  pose: Pose
  children: string
}

export function Speech({ pose, children }: SpeechProps) {
  return (
    <div className="speech">
      <img className="speech__trompelo" src={POSES[pose]} alt="Trompelo" />
      <p className="speech__bubble">{children}</p>
    </div>
  )
}
