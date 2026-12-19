import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'
import chat from './api/chat.js'

export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    {
      name: 'studybuddy-api',
      configureServer(server) {
        server.middlewares.use('/api/chat',async (req,res)=>{
          let raw=''
          for await(const chunk of req){
            raw+=chunk
            if(raw.length>100000){res.writeHead(413).end();return}
          }
          try{req.body=JSON.parse(raw || '{}')}catch{res.writeHead(400).end();return}
          res.status=code=>{res.statusCode=code;return res}
          res.json=data=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(data))}
          await chat(req,res)
        })
      }
    }
  ],
})
