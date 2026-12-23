const FN={
 new_zone:(m,z)=>'New zone: '+trStr(z)+'!',
 hud_floor:(m,n,z)=>'FLOOR '+n+' · '+trStr(z),
 win_line:(m,n,s,b)=>n+' steps · 🔥 '+s+'-day streak'+(b?' · best: '+b+' steps':''),
 dot_pair:(m,a,b)=>{ const x=trStr(a), y=trStr(b); return (x===a&&y===b)?m:x+' · '+y; },
 skin_floor:(m,l,n)=>(l||'')+'Clear floor '+n,
 skin_streak:(m,l,n)=>(l||'')+n+'-day streak',
 skin_stars:(m,l,a,b)=>(l||'')+a+' stars on '+b+' floors',
 skin_gems:(m,l,n)=>(l||'')+'Collect '+n+' gems',
 wallet:(m,n)=>'💎 You have '+n+(+n===1?' gem':' gems')+' to spend',
 need_gems:(m,n,name)=>'You need '+n+' more 💎 for «'+trStr(name)+'»',
 buy:(m,name,n)=>'Buy «'+trStr(name)+'» for 💎 '+n,
 bought:(m,name)=>'Yours! «'+trStr(name)+'»',
 colors:(m,n)=>'Colors: '+trStr(n),
 locked:(m,n)=>'🔒 '+trStr(n),
 next_step:(m,a,w)=>'💡 Next step: '+a+' '+trStr(w),
 share_streak:(m,n)=>'🔥 Streak: '+n+(+n===1?' day':' days')
};
