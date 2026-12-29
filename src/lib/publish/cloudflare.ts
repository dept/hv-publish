import { execFile } from '../util/exec'
import Color from 'ansi-colors'

interface CloudflareDeploymentArgs {
   accountId: string
   apiToken: string
   sitename: string
   /**
    * Directory to upload
    */
   source: string
   branch: string
   commit: {
      hash: string
      subject: string
   }
}

async function deployToCloudflare(args: CloudflareDeploymentArgs): Promise<string> {
   console.log(Color.bold('Deploying to Cloudflare Pages'))
   const { sitename, source, apiToken, branch, commit } = args

   if (!sitename || !apiToken) {
      throw new Error('Missing required Cloudflare configuration')
   }

   // Cloudflare pages doesn't allow uppercase characters in the sitename
   const cfSitename = sitename.toLowerCase()

   // Set CLOUDFLARE_API_TOKEN for wrangler
   process.env.CLOUDFLARE_API_TOKEN = apiToken

   async function performDeploy() {
      console.log(Color.cyan('Deploying files...'))
      const deployArgs = ['--yes', 'wrangler', 'pages', 'deploy', source, `--project-name=${cfSitename}`]

      if (branch !== 'main' && branch !== 'master') {
         deployArgs.push(`--branch=${branch}`)
      } else {
         deployArgs.push('--branch=main')
      }

      if (commit) {
         deployArgs.push(`--commit-message=${commit.subject}`, `--commit-hash=${commit.hash}`)
      }

      const result = await execFile('npx', deployArgs)

      // Extract the deployment URL from wrangler output
      const urlMatch = result.match(/https:\/\/[^\s]+\.pages\.dev/)
      if (!urlMatch) {
         throw new Error('Could not find deployment URL in wrangler output')
      }

      const deployUrl = urlMatch[0]
      console.log(Color.green.bold('Successfully deployed to'), Color.magenta.bold(deployUrl))
      return deployUrl
   }

   try {
      // Try to deploy directly first
      return await performDeploy()

   } catch (deployError: any) {
      // The project may not exist yet: try to create it, then deploy again
      console.log(Color.cyan('Deploy failed. Trying to create the project, in case it does not exist yet...'))
      try {
         await execFile('npx', ['--yes', 'wrangler', 'pages', 'project', 'create', cfSitename, '--production-branch=main'])
      } catch (createError) {
         // Usually because the project exists, so report why the deploy failed
         throw deployError
      }

      // Retry the deployment
      return await performDeploy()
   }
}


export default deployToCloudflare