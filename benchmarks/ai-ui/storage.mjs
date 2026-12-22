import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import {
  readFileSync,
  existsSync,
  readdirSync,
  writeFileSync,
  mkdirSync,
  realpathSync,
  renameSync
} from 'node:fs';
import { join, relative } from 'node:path';
import { root, directory } from './tasks.mjs';

const volume = '/Volumes/Data';
export const base = join(volume, 'CodexTemp/rsuite-ai-ui');
const temp = join(volume, 'CodexTemp/tmp');

export function mounted(info, uuid) {
  return (
    Boolean(uuid) &&
    [
      /^\s*Mounted:\s+Yes\s*$/m,
      /^\s*Mount Point:\s+\/Volumes\/Data\s*$/m,
      /^\s*Device Location:\s+External\s*$/m
    ].every(pattern => pattern.test(info)) &&
    info.match(/^\s*Volume UUID:\s+(\S+)/m)?.[1] === uuid
  );
}

export function external() {
  if (process.platform !== 'darwin')
    throw new Error('Live experiments require the configured macOS external volume.');
  const options = { encoding: 'utf8', timeout: 8000, killSignal: 'SIGKILL' };
  let uuid = process.env.RSUITE_AI_VOLUME_UUID?.trim();
  if (!uuid) {
    try {
      uuid = execFileSync('git', ['config', '--local', '--get', 'rsuite.aiVolumeUUID'], {
        ...options,
        cwd: root
      }).trim();
    } catch (error) {
      if (error.status !== 1) throw error;
    }
  }
  if (!uuid)
    throw new Error('Set rsuite.aiVolumeUUID in local Git config or RSUITE_AI_VOLUME_UUID.');
  if (!mounted(execFileSync('diskutil', ['info', volume], options), uuid))
    throw new Error('Expected external volume ' + uuid);
  process.env.TMPDIR = temp;
  process.env.NODE_DISABLE_COMPILE_CACHE = '1';
  // Bound the probe even when the OS blocks removable-volume access.
  try {
    execFileSync(
      process.execPath,
      [
        '-e',
        `
 const fs=require('node:fs');
 const [base,temp]=process.argv.slice(1);
 if(fs.realpathSync(temp)!==temp)throw new Error('Unexpected temp path');
 fs.mkdirSync(base,{recursive:true,mode:0o700});
 if(fs.realpathSync(base)!==base)throw new Error('Unexpected experiment path');
 for(const folder of [base,temp]){
   const p=fs.mkdtempSync(folder+'/rsuite-check-');
   try{fs.writeFileSync(p+'/ok','ok');if(fs.readFileSync(p+'/ok','utf8')!=='ok')process.exitCode=1;}
   finally{fs.rmSync(p,{recursive:true,force:true});}
 }
 `,
        base,
        temp
      ],
      options
    );
  } catch (error) {
    throw new Error(
      'External read/write check failed at ' +
        base +
        ' (' +
        (error.code || error.message) +
        '). No internal fallback.'
    );
  }
  return base;
}
export function digest(content) {
  return createHash('sha256').update(content).digest('hex');
}
export function fingerprint(paths, archivedDirectory) {
  const hash = createHash('sha256');
  function visit(path, logicalPath) {
    for (const entry of readdirSync(path, { withFileTypes: true }).sort((a, b) =>
      a.name.localeCompare(b.name)
    )) {
      if (['node_modules', 'dist', '.DS_Store'].includes(entry.name)) continue;
      // Editing the write-up or adding runner tests must not reset paid slots.
      if (
        logicalPath === directory &&
        (entry.name.endsWith('.md') || entry.name.endsWith('.test.mjs'))
      )
        continue;
      const file = join(path, entry.name);
      const logicalFile = join(logicalPath, entry.name);
      if (entry.isDirectory()) visit(file, logicalFile);
      else if (entry.isFile())
        hash.update(relative(root, logicalFile) + '\0' + digest(readFileSync(file)));
      else throw new Error('Unsupported snapshot entry ' + file);
    }
  }
  // Archived benchmark files contribute their original repository paths.
  for (const path of paths) visit(path, path === archivedDirectory ? directory : path);
  return hash.digest('hex');
}
export function environment(study) {
  const version = cmd => execFileSync(cmd, ['--version'], { encoding: 'utf8' }).trim();
  const installed = Object.fromEntries(
    [
      'vite',
      'typescript',
      'playwright',
      'rsuite-table',
      'react',
      'react-dom',
      '@testing-library/dom'
    ].map(name => [
      name,
      JSON.parse(readFileSync(join(root, 'node_modules', name, 'package.json'))).version
    ])
  );
  return {
    model: process.env.RSUITE_AI_MODEL || 'gpt-6.3-astra',
    effort: process.env.RSUITE_AI_EFFORT || 'xhigh',
    cli: version('codex'),
    node: process.version,
    installed,
    revision: execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim(),
    workspace: fingerprint([directory, join(root, 'src')]),
    compiler: digest(readFileSync(join(root, 'tsconfig.json'))),
    lock: digest(readFileSync(join(root, 'package-lock.json'))),
    skill: fingerprint([join(root, 'skills/rsuite')]),
    mcp: fingerprint([join(root, 'tooling/mcp')]),
    ...(['recipes', 'discovery', 'lookup'].includes(study) && {
      recipes: fingerprint([join(root, 'docs/public/react/recipes')])
    }),
    docs: fingerprint([join(root, 'docs/public/react/types')])
  };
}
export const readJSON = file => JSON.parse(readFileSync(file, 'utf8'));
export function saveJSON(file, value) {
  const tmp = file + '.' + process.pid + '.tmp';
  writeFileSync(tmp, JSON.stringify(value, null, 2) + '\n', { mode: 0o600, flag: 'wx' });
  renameSync(tmp, file);
}
export function experimentPath(env) {
  const dir = join(base, digest(JSON.stringify(env)).slice(0, 16));
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  if (realpathSync(dir) !== dir) throw new Error('Unexpected experiment path');
  const file = join(dir, 'environment.json');
  if (!existsSync(file)) saveJSON(file, env);
  if (JSON.stringify(readJSON(file)) !== JSON.stringify(env))
    throw new Error('Environment mismatch');
  return dir;
}
