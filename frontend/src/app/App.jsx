import './App.css'
import Editor from '@monaco-editor/react';
import { MonacoBinding } from 'y-monaco';
import { useRef , useMemo ,useState, useEffect} from 'react';
import * as Y from 'yjs'
import { SocketIOProvider } from 'y-socket.io'



function App() {


  const editorRef = useRef(null)
  const ydoc = useMemo(() => new Y.Doc(), [])
  const yText = useMemo(()=> ydoc.getText('monaco'), [ydoc]) 
  const [username, setUsername] = useState((new URLSearchParams(window.location.search)).get('username') || '')
  const [users, setUsers] = useState([])
  const [editorReady, setEditorReady] = useState(false)


  const handleMount = (editor) => {
    editorRef.current = editor
     setEditorReady(true)
  }



  useEffect(()=>{
    if(username && editorRef.current){
      const provider = new SocketIOProvider('http://localhost:5000', 'monaco', ydoc , {autoConnect : true})



      provider.awareness.setLocalStateField('user', {username })

      provider.awareness.on('change', () => {
        const states = Array.from(provider.awareness.getStates().values())
  setUsers(states.map(state => state.user).filter(user => user && user.username))
      })



      function handlebeforeunload(){
     
        provider.awareness.setLocalStateField('user', null)
      }

      window.addEventListener('beforeunload', handlebeforeunload)




      
      const monacoBinding = new MonacoBinding(
      yText, 
      editorRef.current.getModel(), 
      new Set([editorRef.current]), 
      provider.awareness
    )

      return () => {  
        monacoBinding.destroy()
        provider.disconnect()
        window.removeEventListener('beforeunload', handlebeforeunload)
    }}
  },[editorReady, username])





  const handjoin = (e) => {
    e.preventDefault()
    setUsername(e.target.username.value)
    window.history.pushState(null, null, `?username=${e.target.username.value}`)
  }

  if(!username){
    return (
      <div  className='h-screen w-full bg-gray-950 flex items-center justify-center'>
        <form onSubmit={handjoin} className='bg-amber-100 p-5 rounded-md'>
          <h1 className='text-2xl text-gray-800 font-bold mb-4'>Enter your username</h1>
          <input 
            type="text"
            className='border border-gray-300 p-2 rounded-md w-full mb-4'
            name='username'
            
          />

          <button 
            className='bg-gray-800 text-white px-4 py-2 rounded-md w-full cursor-pointer hover:bg-gray-700 transition-colors duration-300'>
            Join
          </button>
        </form>
      </div>
    )
  }
  


  return (
    <>
     <main className='h-screen w-full bg-gray-950 p-2.5 flex gap-2.5'>
 
      <aside className='h-full w-1/4 bg-amber-100 rounded-md'>
       
        <h2 className='text-xl text-gray-800 font-bold p-4 border-b border-gray-300'>Active Users</h2>
        <ul className='p-4'>
          {users.map((user, index) => (
            <li key={index} className='text-gray-700 mb-2 bg-amber-200 p-2'>{user.username}</li>
          ))}
        </ul>
        
      </aside>

      <section className='w-3/4 bg-neutral-800 rounded-md'>
        <Editor
          height="100%"
          defaultLanguage="javascript"
          defaultValue="// some comment"
          theme='vs-dark'
          onMount={handleMount}
        />
       </section>
     </main>


    </>
  )
}

export default App
