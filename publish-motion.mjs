// GitHub Pages builds the reviewed v8 static site from the contents of v8-app.zip.
// Changes to the app can be made in an unpacked copy of the archive.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, cpSync, copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root=fileURLToPath(new URL('.',import.meta.url));
const work=mkdtempSync(join(tmpdir(),'proekt74-'));
const opts={cwd:work,stdio:'inherit'};
try {
  execFileSync('unzip',['-q',join(root,'v8-app.zip')],opts);
  const lobby=Buffer.concat(['01','02'].map(part=>readFileSync(join(root,'v8-lobby.zip.'+part))));
  if (createHash('sha256').update(lobby).digest('hex')!=='177802b6bc534bc94e84d283517b181b8afe8067e9f3908c57e7bffc5a473c2b') {
    throw new Error('Invalid lobby sequence archive');
  }
  writeFileSync(join(work,'v8-lobby.zip'),lobby);
  for(const name of ['images','film','sequence']) {
    const file='v8-'+name+'.zip';
    copyFileSync(join(root,file),join(work,file));
  }
  execFileSync('python3',['-B','pages.py',work],opts);
  cpSync(join(work,'dist'),join(root,'dist'),{recursive:true});
} finally {
  rmSync(work,{recursive:true,force:true});
}
