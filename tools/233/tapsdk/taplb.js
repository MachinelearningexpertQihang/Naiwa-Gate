/* ===================== TapTap 排行榜：假装成 B站 Toy 的 toy 对象 =====================
   几个奶蛙游戏的排行榜代码都是按 B站 Toy 写的（toy.submitScore / getRankList / getMyRank）。
   在 TapTap 里，用 tap.getLeaderboardManager() 实现这三个方法，游戏代码一行不用改。
   榜号 → TapTap 排行榜编号 写在 TAP_CFG.lb 里（{"1":"xxx","1w":"周榜编号（可选）"}）；
   没填编号、不在 TapTap 里时什么都不做（游戏会显示「排行榜暂未开放」）。
   只提供排行榜，不提供 toy 的其他方法（云存档由 tapcloud.js 负责）。 */
(function(){if(window.toy)return;const C=window.TAP_CFG||{},L=C.lb||{};
 if(typeof tap==="undefined"||!tap.getLeaderboardManager||!Object.values(L).some(Boolean))return;
 const id=(b,per)=>(per==="week"&&L[b+"w"])||L[b]||"";
 const call=(fn,a)=>new Promise((res,rej)=>{try{tap.getLeaderboardManager()[fn](Object.assign({},a,{callback:{onSuccess:res,onFailure:(c,m)=>rej(new Error(c+":"+m))}}))}catch(e){rej(e)}});
 const nm=e=>(e&&((e.user&&(e.user.name||e.user.nickname))||(e.player&&(e.player.name||e.player.nickname))||e.nickname||e.userName||e.name))||"玩家";
 const sc=e=>+((e&&(e.score!=null?e.score:e.scoreValue))||0);
 window.toy={__tap:1,
  submitScore(o){const i=id(o.board);if(!i)return Promise.resolve({});return call("submitScores",{scores:[{leaderboardId:i,score:Math.max(0,Math.floor(+o.score||0))}]})},
  getRankList(o){const i=id(o.board,o.period);if(!i)return Promise.resolve([]);return call("loadLeaderboardScores",{leaderboardId:i,collection:"public",maxSize:Math.min(200,o.limit||50)})
   .then(r=>{const a=(r&&(r.scores||r.list||(r.data&&(r.data.scores||r.data.list))))||[];return a.map((e,k)=>({rank:e.rank||k+1,nickname:nm(e),score:sc(e)}))})},
  getMyRank(o){const i=id(o.board,o.period);if(!i)return Promise.resolve(null);return call("loadCurrentPlayerLeaderboardScore",{leaderboardId:i,collection:"public"})
   .then(r=>r?{rank:r.rank||(r.data&&r.data.rank),score:sc(r.data||r),nickname:nm(r)}:null)},
  openTapBoard(b){const i=id(b);if(i)return call("openLeaderboard",{leaderboardId:i,collection:"public"});return Promise.resolve()}};
})();
