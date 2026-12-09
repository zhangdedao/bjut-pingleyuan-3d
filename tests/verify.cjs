'use strict';
const path=require('node:path');
const {spawnSync}=require('node:child_process');
const file=path.resolve(process.argv[2]||path.join(__dirname,'..','BJUT_Pingleyuan_3D_optimized.html'));
const project=path.resolve(process.argv[3]||path.dirname(file));
const checks=path.join(__dirname,'checks');
for(const name of ['geodata','roofs','geometry','rendering','navigation','connectivity']){
 console.log('\n['+name+']');
 const result=spawnSync(process.execPath,[path.join(checks,name+'.cjs'),file,project],{encoding:'utf8'});
 if(result.stdout)process.stdout.write(result.stdout);
 if(result.stderr)process.stderr.write(result.stderr);
 if(result.error)throw result.error;
 if(result.status!==0)process.exit(result.status??1);
}
