import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// GitHub Pages and extracted previews use a classic script so file:// works.
export default defineConfig({
  publicDir:false,
  plugins: [
    react(),
    {
      name:"portfolio-dev-entry",
      apply:"serve",
      transformIndexHtml:{
        order:"pre",
        handler(html){
          return html.replace('<script src="assets/app.js">','<script type="module" src="/src/main.tsx">').replace('<link rel="stylesheet" href="assets/app.css">','');
        }
      }
    }
  ],
  build:{
    outDir:"assets",emptyOutDir:false,sourcemap:"hidden",
    lib:{entry:"src/main.tsx",name:"Portfolio",formats:["iife"],fileName:()=> "app.js",cssFileName:"app"},
  },
  define:{"process.env.NODE_ENV": JSON.stringify(process.env.NODE_ENV || "production")}
});
