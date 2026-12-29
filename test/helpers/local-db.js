import {DatabaseSync} from 'node:sqlite'
import {timingSafeEqual} from 'node:crypto'
if(!crypto.subtle.timingSafeEqual)crypto.subtle.timingSafeEqual=timingSafeEqual
// Local adapter for the D1 operations used by the Worker.
export function database(){
 const db=new DatabaseSync(':memory:')
 return {
  prepare(sql){
   const stmt=()=>db.prepare(sql)
   let values=[]
   return {
    bind(...args){values=args;return this},
    first(){return stmt().get(...values)||null},
    all(){return {results:stmt().all(...values)}},
    run(){return {meta:stmt().run(...values)}}
   }
  },
  batch(statements){
   db.exec('BEGIN')
   try{
    const result=statements.map(s=>s.run())
    db.exec('COMMIT')
    return Promise.resolve(result)
   }catch(err){db.exec('ROLLBACK');return Promise.reject(err)}
  }
 }
}
