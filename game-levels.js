(function (root, factory) {
  const levels = factory();
  if (typeof module === "object" && module.exports) module.exports = levels;
  if (root) root.GlyphPeriscopeLevels = levels;
})(typeof globalThis === "object" ? globalThis : this, function () {
  "use strict";

  return [
    {name:"First Etching",subtitle:"Learn the prism paths",player:[72,528],exit:[888,72],glyphs:[[240,528],[480,288],[816,144]],walls:[[3,2],[3,3],[3,4],[7,1],[7,2],[7,3],[11,8],[11,9]],gates:[{x:384,y:240,vertical:true,open:false},{x:624,y:432,vertical:false,open:true}],sentries:[[432,144,1,0,90,432],[720,336,0,1,300,480]],winds:[]},
    {name:"Patrol Watch",subtitle:"Read the sentry routes",player:[72,528],exit:[888,72],glyphs:[[192,144],[480,528],[816,384]],walls:[[4,1],[4,2],[4,3],[4,4],[8,7],[8,8],[8,9],[10,2],[10,3]],gates:[{x:288,y:336,vertical:false,open:false},{x:672,y:192,vertical:true,open:false}],sentries:[[288,144,1,0,160,432],[576,384,0,1,144,480],[768,240,1,0,96,240]],winds:[]},
    {name:"Twin Obelisks",subtitle:"Rotate both prism gates",player:[72,528],exit:[888,72],glyphs:[[144,288],[480,144],[816,480]],walls:[[2,2],[2,3],[2,4],[6,2],[6,3],[6,4],[10,7],[10,8],[10,9],[14,2],[14,3]],gates:[{x:336,y:288,vertical:true,open:false},{x:624,y:336,vertical:false,open:false}],sentries:[[240,432,1,0,144,432],[528,192,0,1,144,432],[768,288,1,0,96,240]],winds:[]},
    {name:"Eroding Winds",subtitle:"Fight the moving desert gusts",player:[72,528],exit:[888,72],glyphs:[[192,432],[480,144],[816,384]],walls:[[3,1],[3,2],[3,3],[3,4],[9,7],[9,8],[9,9],[13,2],[13,3],[13,4]],gates:[{x:384,y:336,vertical:false,open:false},{x:672,y:240,vertical:true,open:false}],sentries:[[240,192,1,0,144,480],[576,432,0,1,144,480],[816,192,1,0,96,240]],winds:[{x:240,y:240,w:190,h:95,dir:1},{x:570,y:390,w:210,h:100,dir:-1}]},
    {name:"The Final Periscope",subtitle:"Master the monolith court",player:[72,528],exit:[888,72],glyphs:[[144,144],[480,528],[816,144]],walls:[[2,2],[2,3],[2,4],[5,7],[5,8],[5,9],[9,1],[9,2],[9,3],[13,7],[13,8],[13,9],[16,3],[16,4]],gates:[{x:288,y:240,vertical:true,open:false},{x:480,y:336,vertical:false,open:false},{x:720,y:240,vertical:true,open:false}],sentries:[[240,384,1,0,144,480],[432,144,0,1,144,432],[672,432,1,0,96,240],[816,288,0,1,96,432]],winds:[{x:180,y:210,w:170,h:90,dir:1},{x:510,y:410,w:180,h:85,dir:-1},{x:700,y:110,w:130,h:80,dir:1}]}
  ];
});
