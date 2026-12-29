import * as ChildProcess from 'child_process';
import log from './log';
import { hideCredentials } from './hideCredentials';

interface Options {
   cwd?: string
}

/**
 * Run a command line in a shell. Only for fixed commands: a value from outside,
 * like a commit message or a branch name, could break it or run other commands.
 * Use `execFile` for those.
 */
export function exec(cmd: string, options: Options = {}): Promise<string> {
   return new Promise((resolve, reject) => {
      log(addSpaceToBeginning(trimLines(cmd)).replace(' ', '►'), 'gray')
      ChildProcess.exec(cmd, options, handleResult(resolve, reject))
   })
}

/**
 * Run a program without a shell: every argument arrives exactly as given,
 * whatever quotes, spaces or `$(...)` it contains.
 */
export function execFile(file: string, args: string[], options: Options = {}): Promise<string> {
   return new Promise((resolve, reject) => {
      log(addSpaceToBeginning([file, ...args].join(' ')).replace(' ', '►'), 'gray')
      ChildProcess.execFile(file, args, options, handleResult(resolve, reject))
   })
}

function handleResult(resolve: (stdout: string) => void, reject: (error: Error) => void) {
   return (error: Error | null, stdout: string, stderr: string) => {
      if (error) {
         log(addSpaceToBeginning(stderr), 'red')
         // The error contains the full command and is often logged by the caller
         reject(new Error(hideCredentials(error.message)))
      } else {
         log(addSpaceToBeginning(stdout), 'green')
         resolve(stdout)
      }
   }
}

function addSpaceToBeginning(str: string): string {
   return str.replace(/^/gm, '   ')
}

function trimLines(str: string): string {
   return str.replace(/^\s+/gm, '')
} 