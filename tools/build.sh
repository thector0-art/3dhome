#!/bin/sh
# src/ 의 파일을 하나로 합쳐 더블클릭으로 열리는 HTML을 만듭니다.  사용: sh tools/build.sh
cd "$(dirname "$0")/.." && node -e '
const fs=require("fs");let h=fs.readFileSync("src/index.html","utf8");
h=h.replace(/<link rel="stylesheet" href="(style\.css)">/,(_,f)=>"<style>"+fs.readFileSync("src/"+f,"utf8")+"</style>");
h=h.replace(/<script src="([^":]+)"><\/script>/g,(_,f)=>"<script>"+fs.readFileSync("src/"+f,"utf8").replace(/<\/script/g,"<\\/script")+"</script>");
fs.writeFileSync("우리집 3D 시뮬레이터.html",h);console.log("ok",h.length)'
