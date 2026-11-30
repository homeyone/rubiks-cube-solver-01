const FACES='URFDLB';
const f=(face,n)=>9*FACES.indexOf(face)+n-1;
const BASIC=[
 {cp:[3,0,1,2,4,5,6,7],co:[0,0,0,0,0,0,0,0],ep:[3,0,1,2,4,5,6,7,8,9,10,11],eo:[0,0,0,0,0,0,0,0,0,0,0,0]},
 {cp:[4,1,2,0,7,5,6,3],co:[2,0,0,1,1,0,0,2],ep:[8,1,2,3,11,5,6,7,4,9,10,0],eo:[0,0,0,0,0,0,0,0,0,0,0,0]},
 {cp:[1,5,2,3,0,4,6,7],co:[1,2,0,0,2,1,0,0],ep:[0,9,2,3,4,8,6,7,1,5,10,11],eo:[0,1,0,0,0,1,0,0,1,1,0,0]},
 {cp:[0,1,2,3,5,6,7,4],co:[0,0,0,0,0,0,0,0],ep:[0,1,2,3,5,6,7,4,8,9,10,11],eo:[0,0,0,0,0,0,0,0,0,0,0,0]},
 {cp:[0,2,6,3,4,1,5,7],co:[0,1,2,0,0,2,1,0],ep:[0,1,10,3,4,5,9,7,8,2,6,11],eo:[0,0,0,0,0,0,0,0,0,0,0,0]},
 {cp:[0,1,3,7,4,5,2,6],co:[0,0,1,2,0,0,2,1],ep:[0,1,2,11,4,5,6,10,8,9,3,7],eo:[0,0,0,1,0,0,0,1,0,0,1,1]}
];
const CORNER_FACELET=[[f('U',9),f('R',1),f('F',3)],[f('U',7),f('F',1),f('L',3)],[f('U',1),f('L',1),f('B',3)],[f('U',3),f('B',1),f('R',3)],[f('D',3),f('F',9),f('R',7)],[f('D',1),f('L',9),f('F',7)],[f('D',7),f('B',9),f('L',7)],[f('D',9),f('R',9),f('B',7)]];
const EDGE_FACELET=[[f('U',6),f('R',2)],[f('U',8),f('F',2)],[f('U',4),f('L',2)],[f('U',2),f('B',2)],[f('D',6),f('R',8)],[f('D',2),f('F',8)],[f('D',4),f('L',8)],[f('D',8),f('B',8)],[f('F',6),f('R',4)],[f('F',4),f('L',6)],[f('B',6),f('L',4)],[f('B',4),f('R',6)]];
const CORNER_COLOR=['URF','UFL','ULB','UBR','DFR','DLF','DBL','DRB'];
const EDGE_COLOR=['UR','UF','UL','UB','DR','DF','DL','DB','FR','FL','BL','BR'];

function moveName(m){
  return FACES[(m/3)|0]+['','2',"'"][m%3];
}

function parseMoves(text){
  if(typeof text!=='string') return null;
  const moves=[];
  const parts=text.split(/\s+/);
  for(const token of parts){
    if(!token) continue;
    const match=/^([URFDLB])([2']?)$/.exec(token);
    if(!match) return null;
    const letter=match[1];
    const suffix=match[2];
    const power=suffix===''?0:suffix==='2'?1:2;
    moves.push(FACES.indexOf(letter)*3+power);
  }
  return moves;
}

class Cube{
  constructor(o){
    this.cp=o?o.cp.slice():[0,1,2,3,4,5,6,7];
    this.co=o?o.co.slice():[0,0,0,0,0,0,0,0];
    this.ep=o?o.ep.slice():[0,1,2,3,4,5,6,7,8,9,10,11];
    this.eo=o?o.eo.slice():[0,0,0,0,0,0,0,0,0,0,0,0];
  }

  clone(){
    return new Cube(this);
  }

  cornerMultiply(m){
    const cp=this.cp;
    const co=this.co;
    const ncp=new Array(8);
    const nco=new Array(8);
    for(let to=0;to<8;to++){
      const from=m.cp[to];
      ncp[to]=cp[from];
      nco[to]=(co[from]+m.co[to])%3;
    }
    this.cp=ncp;
    this.co=nco;
    return this;
  }

  edgeMultiply(m){
    const ep=this.ep;
    const eo=this.eo;
    const nep=new Array(12);
    const neo=new Array(12);
    for(let to=0;to<12;to++){
      const from=m.ep[to];
      nep[to]=ep[from];
      neo[to]=(eo[from]+m.eo[to])%2;
    }
    this.ep=nep;
    this.eo=neo;
    return this;
  }

  turn(m){
    const face=(m/3)|0;
    const power=m%3;
    for(let i=0;i<=power;i++){
      this.cornerMultiply(BASIC[face]);
      this.edgeMultiply(BASIC[face]);
    }
    return this;
  }

  apply(moves){
    for(const m of moves) this.turn(m);
    return this;
  }

  isSolved(){
    for(let i=0;i<8;i++) if(this.cp[i]!==i||this.co[i]!==0) return false;
    for(let i=0;i<12;i++) if(this.ep[i]!==i||this.eo[i]!==0) return false;
    return true;
  }

  toFacelets(){
    const out=new Array(54);
    for(let i=0;i<6;i++) out[9*i+4]=FACES[i];
    for(let i=0;i<8;i++){
      for(let n=0;n<3;n++){
        out[CORNER_FACELET[i][(n+this.co[i])%3]]=CORNER_COLOR[this.cp[i]][n];
      }
    }
    for(let i=0;i<12;i++){
      for(let n=0;n<2;n++){
        out[EDGE_FACELET[i][(n+this.eo[i])%2]]=EDGE_COLOR[this.ep[i]][n];
      }
    }
    return out.join('');
  }

  static fromFacelets(s){
    if(!/^[URFDLB]{54}$/.test(s)) return null;
    for(let i=0;i<6;i++) if(s[9*i+4]!==FACES[i]) return null;

    const cp=new Array(8);
    const co=new Array(8);
    const seenC=new Set();
    for(let i=0;i<8;i++){
      let ori=-1;
      for(let o=0;o<3;o++){
        const c=s[CORNER_FACELET[i][o]];
        if(c==='U'||c==='D'){
          ori=o;
          break;
        }
      }
      if(ori<0) return null;
      const col1=s[CORNER_FACELET[i][(ori+1)%3]];
      const col2=s[CORNER_FACELET[i][(ori+2)%3]];
      const j=CORNER_COLOR.findIndex(cc=>cc[0]===s[CORNER_FACELET[i][ori]]&&cc[1]===col1&&cc[2]===col2);
      if(j<0||seenC.has(j)) return null;
      seenC.add(j);
      cp[i]=j;
      co[i]=ori;
    }

    const ep=new Array(12);
    const eo=new Array(12);
    const seenE=new Set();
    for(let i=0;i<12;i++){
      const a=s[EDGE_FACELET[i][0]];
      const b=s[EDGE_FACELET[i][1]];
      let j=EDGE_COLOR.findIndex(ec=>ec[0]===a&&ec[1]===b);
      let o=0;
      if(j<0){
        j=EDGE_COLOR.findIndex(ec=>ec[0]===b&&ec[1]===a);
        o=1;
      }
      if(j<0||seenE.has(j)) return null;
      seenE.add(j);
      ep[i]=j;
      eo[i]=o;
    }
    const cube=new Cube({cp,co,ep,eo});
    return cube.toFacelets()===s?cube:null;
  }
}

export { FACES, BASIC, Cube, moveName, parseMoves };
