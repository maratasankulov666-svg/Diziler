import {open} from "./serve.mjs";const x=await open(process.argv[2],{width:1600,height:1400});await x.p.screenshot({path:process.argv[3]});await x.close();
