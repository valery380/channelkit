import { spawn } from 'child_process';
import { join } from 'path';
import { existsSync } from 'fs';
import { Channel } from '../channels/base';

export async function restartProcess(channels: Map<string, Channel>): Promise<void> {
  // Under launchd with KeepAlive, self-spawning races the launchd respawn: both
  // instances fight over the port and the conflict handler kill -9s one of them,
  // which can corrupt the SQLite WAL. Just exit and let launchd do the respawn.
  if ((process.env.XPC_SERVICE_NAME || '').startsWith('com.channelkit')) {
    await Promise.allSettled([...channels.values()].map(ch => ch.disconnect()));
    process.exit(0);
  }

  const argv1 = process.argv[1] || '';
  const tsxBin = join(process.cwd(), 'node_modules', '.bin', 'tsx');
  const tsxCmd = existsSync(tsxBin) ? tsxBin : 'tsx';
  let cmd: string;
  let args: string[];
  if (argv1.endsWith('.ts')) {
    cmd = tsxCmd;
    args = process.argv.slice(1);
  } else if (argv1.includes('tsx')) {
    cmd = tsxCmd;
    args = process.argv.slice(2);
  } else {
    cmd = process.execPath;
    args = process.argv.slice(1);
  }
  await Promise.allSettled([...channels.values()].map(ch => ch.disconnect()));

  const child = spawn(cmd, args, {
    detached: true,
    stdio: 'inherit',
    env: process.env,
    cwd: process.cwd(),
  });
  child.unref();
  process.exit(0);
}
