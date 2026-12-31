import './adversary.css'
import fog from '~/assets/adversary-fog.svg'
import fork from '~/assets/adversary-fork.svg'
import nibbler from '~/assets/adversary-nibbler.svg'
import scatterbrain from '~/assets/adversary-scatterbrain.svg'
import shadow from '~/assets/adversary-shadow.svg'

export const FACES = { shadow, fork, nibbler, fog, scatterbrain }
export type AdversaryName = keyof typeof FACES
export const ADVERSARIES = Object.keys(FACES) as AdversaryName[]

export default function Adversary({ name }: { name: AdversaryName }) {
  return <img className="adversary" src={FACES[name]} alt="" />
}
