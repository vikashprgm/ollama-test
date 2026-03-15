import { createFileRoute } from '@tanstack/react-router'
import { createServerFn, useServerFn } from '@tanstack/react-start'
import { Textarea } from '#/components/ui/textarea'
import { Button } from '#/components/ui/button'
import ollama from 'ollama'
import { useState } from 'react'

export const Route = createFileRoute('/')({ 
  component: App 
})

const chat = createServerFn({ method : 'POST' })
.inputValidator((prompt : string) => prompt)
.handler(
  async ({data:prompt})=>{
    try{
      const res = await ollama.generate({
        model : 'gemma3:270m',
        prompt : prompt
      })
      return res
    }
    catch(err : any){
      await ollama.pull({
        model : 'gemma3:270m'
      })
      throw err
    }
  }
)
function App() {
  const [response,setResponse] = useState<string>('Nothing yet!')
  const [prompt,setPrompt] = useState<string>('Say hello!')
  
  const runchat = useServerFn(chat)
  
  const handleClick = async () => {
    try {
      const result = await runchat({data : prompt})
      setResponse(result.response) 
    }
    catch (err : any){
      return err
    }
  }

  return (
    <div className='p-10 flex flex-col items-center gap-4'>
      <div className="grid w-full max-w-xl gap-2">
        <Textarea 
          value={prompt} 
          onChange={(e) => setPrompt(e.target.value)} 
          placeholder="Type your message here." 
        />
        <Button onClick={handleClick}>Send message</Button>
      </div>
      <div className="max-w-xl w-full p-4 border rounded-md bg-slate-50">
        <strong>Response:</strong>
        <p className="mt-2 whitespace-pre-wrap">{response}</p>
      </div>
    </div>
  )
}
