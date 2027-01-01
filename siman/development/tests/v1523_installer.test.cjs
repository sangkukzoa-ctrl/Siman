/* v1.5.23 regression: installer R16 registers the unpacked extension into a fresh
   browser profile without user clicks, and every shipped surface still agrees on one
   version. Static source checks only: the real Chrome run happens in CI. */
const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const app=f=>read(path.join('app',f));
const manifest=JSON.parse(app('manifest.json'));
const coreSrc=app('core.js'),htmlSrc=app('search.html'),csSrc=read('installer/SimanSetup.cs');
const cases=[];
const ok=(name,fn)=>cases.push([name,fn]);

// Strip comments and literals so structural checks cannot match prose.
function codeOnly(src){
 let out='',i=0,n=src.length;
 while(i<n){
  const c=src[i],d=src[i+1];
  if(c==='/'&&d==='/'){while(i<n&&src[i]!=='\n')i++;continue;}
  if(c==='/'&&d==='*'){i+=2;while(i<n&&!(src[i]==='*'&&src[i+1]==='/'))i++;i+=2;continue;}
  if(c==='@'&&d==='"'){i+=2;while(i<n){if(src[i]==='"'){if(src[i+1]==='"'){i+=2;continue;}i++;break;}i++;}out+='""';continue;}
  if(c==='"'||c==="'"){const q=c;i++;while(i<n){if(src[i]==='\\'){i+=2;continue;}if(src[i]===q){i++;break;}i++;}out+=q+q;continue;}
  out+=c;i++;
 }
 return out;
}
const csCode=codeOnly(csSrc);
function balance(src){
 const code=codeOnly(src),pairs={'{':'}','(':')','[':']'},stack=[];
 for(const ch of code){
  if(pairs[ch])stack.push(pairs[ch]);
  else if(ch==='}'||ch===')'||ch===']'){if(stack.pop()!==ch)return false;}
 }
 return stack.length===0;
}
const bodyOf=name=>{
 const start=csSrc.indexOf(name);
 assert.ok(start>=0,name+' missing');
 return csSrc.slice(start);
};

ok('v1.5.23 is the single version on every shipped surface',()=>{
 assert.strictEqual(manifest.version,'1.5.23');
 assert.ok(coreSrc.includes("const BUILD_VERSION='1.5.23'"),'core.js BUILD_VERSION drifted');
 assert.ok(htmlSrc.includes('v1.5.23'),'search.html label drifted');
 assert.ok(csSrc.includes('AppVersion = "1.5.23"'),'installer AppVersion drifted');
 assert.ok(manifest.description.includes('v1.5.23'),'manifest description drifted');
});

ok('the installer reports revision 16',()=>{
 assert.ok(csSrc.includes('InstallerRevision = "16"'),'installer revision drifted');
});

ok('the installer source stays balanced after the R16 edits',()=>{
 assert.ok(balance(csSrc),'unbalanced braces, parentheses or brackets in SimanSetup.cs');
});

ok('the new installer code stays inside C# 5 syntax',()=>{
 assert.ok(!/\$"/.test(csCode),'interpolated strings need a newer compiler');
 assert.ok(!/\?\./.test(csCode),'null-conditional operators need a newer compiler');
 assert.ok(!/\bnameof\s*\(/.test(csCode),'nameof needs a newer compiler');
 assert.ok(!/=>/.test(csCode),'expression-bodied members need a newer compiler');
});

ok('--register-browser installs first and reports a distinct failure code',()=>{
 assert.ok(csSrc.includes('args[0] == "--register-browser"'),'CLI switch missing');
 assert.ok(csSrc.includes('if (String.IsNullOrEmpty(InstalledVersion())) InstallCore();'),'a fresh machine is not installed before registering');
 assert.ok(csSrc.includes('return TryAutoRegister(wanted) ? 0 : 7;'),'registration result is not reported');
 assert.ok(csSrc.includes('if (wanted != "chrome" && wanted != "msedge") return 4;'),'unknown browser names must be rejected');
});

ok('automatic registration is wired into both the first-install and the button path',()=>{
 const install=bodyOf('void DoInstall(bool automatic)');
 assert.ok(install.includes('Program.TryAutoRegister(preferred)'),'first install never tries automatic registration');
 assert.ok(install.includes('Program.PreferredBrowser()'),'first install does not pick a browser');
 assert.ok(install.includes('autoTimer.Interval = 1800'),'a successful automatic registration does not close the window');
 const register=bodyOf('void Register(string browser, string address)');
 assert.ok(register.indexOf('Program.TryAutoRegister(browser)')<register.indexOf('if (!CopyPath()) return;'),'the manual guide must only run after automatic registration fails');
});

ok('a failed automatic registration still shows the manual steps',()=>{
 const install=bodyOf('void DoInstall(bool automatic)');
 assert.ok(install.includes('if (applied.Found == 0 && autoNote.Length == 0)'),'the manual guide is no longer reachable');
 assert.ok(install.includes('아래의 Chrome 또는 Edge 등록 버튼으로 최초 한 번만 연결하세요'),'the manual guide text was lost');
 const register=bodyOf('void Register(string browser, string address)');
 assert.ok(register.includes('압축해제된 확장 프로그램을 로드'),'the manual registration steps were lost');
});

ok('automatic registration drives the real extensions page',()=>{
 const body=bodyOf('internal static bool TryAutoRegister(string browser)');
 assert.ok(body.includes('scheme + "://extensions/"'),'the extensions page is not opened');
 assert.ok(body.includes('"developer mode", "개발자 모드"'),'developer mode toggle is not handled');
 assert.ok(body.includes('"load unpacked"'),'the load-unpacked button is not handled');
 assert.ok(body.includes('FindFolderDialog(browser)'),'the folder dialog is not located');
 assert.ok(body.includes('FillFolderDialog(dialog, Target)'),'the install path is not typed into the dialog');
 assert.ok(body.includes('ClickNamedControl(dialog'),'the folder dialog is not confirmed');
 assert.ok(body.includes('DiscoverBrowserExtensions(true).Count > 0'),'success is not proven against the browser profile');
 assert.ok(body.includes('"AUTO REGISTER: " + (confirmed ? "confirmed" : "not confirmed")'),'the confirmation is not logged');
});

ok('profile discovery accepts a quiet mode and keeps browser folders aligned',()=>{
 assert.ok(csSrc.includes('DiscoverBrowserExtensions(bool quiet = false)'),'quiet overload missing');
 assert.ok(csSrc.includes('if (!quiet) Log("BROWSER FOUND: "'),'quiet mode still logs every profile hit');
 const binaries=csSrc.match(/string\[\] binaries = \{([^}]+)\};/);
 const dirs=csSrc.match(/string\[\] dataDirs = \{([\s\S]*?)\};/);
 assert.ok(binaries&&dirs,'profile discovery tables missing');
 assert.strictEqual(binaries[1].split(',').length,dirs[1].split('Path.Combine').length-1,'binaries and dataDirs must stay the same length');
 assert.ok(dirs[1].includes('Chrome for Testing'),'Chrome for Testing profiles are not inspected');
});

ok('the browser is launched with accessibility and without first-run prompts',()=>{
 assert.ok(csSrc.includes('--force-renderer-accessibility'),'UI Automation cannot read the page without the accessibility switch');
 assert.ok(csSrc.includes('--no-first-run --no-default-browser-check'),'a fresh profile would block on the first-run dialog');
 assert.ok(csSrc.includes('for (int i = 0; i < 30 && !IsBrowserForeground(browser); i++)'),'the first window wait is too short for a cold profile');
});

ok('the preferred browser comes from the Windows default-browser choice',()=>{
 const body=bodyOf('internal static string PreferredBrowser()');
 assert.ok(body.includes('UrlAssociations\\http\\UserChoice'),'the default browser association is not read');
 assert.ok(body.includes('ProgId'),'the ProgId is not read');
 assert.ok(body.includes('if (chrome && !edge) return "chrome";'),'a single installed browser is not used');
});

ok('the folder dialog is filled through UI Automation, not keystrokes',()=>{
 const body=bodyOf('static bool FillFolderDialog(AutomationElement dialog, string folder)');
 assert.ok(body.includes('ValuePattern.Pattern'),'the folder field is not set through ValuePattern');
 assert.ok(body.includes('pattern.SetValue(folder)'),'the install path is not written');
 assert.ok(!body.includes('SendKeys'),'keystrokes must not be used for the folder dialog');
});

ok('the third card describes the automatic registration',()=>{
 assert.ok(csSrc.includes('03   최초 설치 시 브라우저 자동 등록'),'the card title still describes manual registration');
 assert.ok(csSrc.includes('자동 등록이 되지 않을 때만 아래 버튼으로 직접 연결하세요'),'the card does not explain the fallback');
});

(async()=>{
 let failed=0;
 for(const [name,fn] of cases){
  try{await fn();console.log('ok   '+name)}
  catch(e){failed++;console.error('FAIL '+name+' :: '+e.message)}
 }
 console.log((failed?'FAILED ':'PASS ')+(cases.length-failed)+'/'+cases.length);
 process.exit(failed?1:0);
})();
