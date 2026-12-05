// Restrained microstructure. Preserve the model's safety and information colors.
export function surfaceFinish(THREE) {
  const cache = new Map();
  function texture(family) {
    if (cache.has(family)) return cache.get(family);
    const size = 64, data = new Uint8Array(size * size * 4);
    let seed = 4273;
    const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32 - .5);
    for (let y=0;y<size;y++) for (let x=0;x<size;x++) {
      const stripe = family==='machined' ? 9*Math.sin(y*1.36)+4*Math.sin(y*2.15) : 4*Math.sin(x*.6+y*.7);
      const v = Math.round(190 + stripe + random()*(family==='mineral'?80:38));
      const index=4*(y*size+x);data.set([v,v,v,255],index);
    }
    const tex = new THREE.DataTexture(data,size,size,THREE.RGBAFormat);
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    tex.repeat.set(family==='machined'?2:4,family==='machined'?5:4);
    tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps=true;tex.needsUpdate=true;
    cache.set(family,tex);return tex;
  }
  return {
    parameters(color,roughness,metalness) {
      const tone=new THREE.Color(color);
      const chroma=Math.max(tone.r,tone.g,tone.b)-Math.min(tone.r,tone.g,tone.b);
      if (metalness>=.48) return {bumpMap:texture('machined'),bumpScale:.005};
      if (chroma<.24&&roughness>=.88) return {bumpMap:texture('mineral'),bumpScale:.021};
      if (chroma<.29&&roughness>=.38&&roughness<.78) return {bumpMap:texture('coat'),bumpScale:.007};
      return {};
    },
    dispose() { for (const map of cache.values()) map.dispose();cache.clear(); },
  };
}
