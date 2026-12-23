"""Provide a test player to the offline game regression suites."""
def player(page):
    page.add_init_script("""(()=>{
      const user={id:'tester',email:'tester@example.org'}
      localStorage.setItem('lab-session', JSON.stringify({user,access_token:'fixture',refresh_token:'fixture',expires_at:Date.now()/1000+3600}))
      let sdk
      Object.defineProperty(window,'supabase',{configurable:true,get:()=>sdk,set:real=>{
        sdk={createClient(url,key,options){
          const client=real.createClient(url,key,options)
          client.auth.getUser=async()=>({data:{user}})
          client.auth.getClaims=async()=>({data:{claims:{sub:user.id,email:user.email,iss:url+'/auth/v1',aud:'authenticated'}}})
          return client
        }}
      }})
    })()""")
    page.route("**/rest/v1/player_progress*",lambda route:route.fulfill(json=[]))
