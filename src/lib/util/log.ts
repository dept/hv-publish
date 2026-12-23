import Color from 'ansi-colors'
import { hideCredentials } from './hideCredentials'

export default function log(msg: string, color: string | null = null): void {
   msg = hideCredentials(msg)
   if (color) {
      console.log(Color[color](msg))
   } else {
      console.log(msg)
   }
} 