import { createClient } from "@/lib/supabase/server";
import { isLearningPathAccountEnabled } from "@/lib/learning-path-feature";
import { apiErrorResponse } from "@/lib/api-error";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const headers={"Cache-Control":"no-store"};
const errorResponse=(error:string,status:number)=>Response.json({error},{status,headers});
const errorFor=(message:string)=>/unknown lesson|invalid answers|all questions must|invalid answer selection|invalid numeric answer/.test(message)?400:/expired|round mismatch|attempt not found/.test(message)?409:503;
export async function GET(){
  if(!isLearningPathAccountEnabled())return errorResponse("Konta mācību ceļš vēl nav ieslēgts.",503);
  try {
    const supabase=await createClient();
    const {data:{user},error:authError}=await supabase.auth.getUser();
    if(authError||!user)return errorResponse("Sesija ir beigusies. Pieslēdzies vēlreiz.",401);
    const {data,error}=await supabase.rpc("learning_path_v2_get_progress");
    if(error){console.error("Learning path v2 progress:",error.code);return errorResponse("Neizdevās ielādēt pārbaudīto mācību progresu.",503);}
    return Response.json(data,{headers});
  }catch(error){return apiErrorResponse(error,"Neizdevās ielādēt pārbaudīto mācību progresu.");}
}
export async function POST(request:Request){
  if(!isLearningPathAccountEnabled())return errorResponse("Konta mācību ceļš vēl nav ieslēgts.",503);
  try{
    let body:unknown;
    try{body=await request.json();}catch{return errorResponse("Nederīgi pārbaudes dati.",400);}
    if(!body||typeof body!=="object"||Array.isArray(body))return errorResponse("Nederīgi pārbaudes dati.",400);
    const b=body as Record<string,unknown>;
    const supabase=await createClient();
    const {data:{user},error:authError}=await supabase.auth.getUser();
    if(authError||!user)return errorResponse("Sesija ir beigusies. Pieslēdzies vēlreiz.",401);
    if(b.action==="start"&&typeof b.lessonId==="string"&&b.lessonId.length<100){
      const {data,error}=await supabase.rpc("learning_path_v2_start",{p_lesson_id:b.lessonId});
      if(error)return errorResponse("Neizdevās sākt zināšanu pārbaudi.",errorFor(error.message));
      return Response.json(data,{headers});
    }
    if(b.action==="submit"&&typeof b.attemptId==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(b.attemptId)&&typeof b.round==="number"&&Number.isInteger(b.round)&&b.round>=0&&b.round<=100&&b.answers&&typeof b.answers==="object"&&!Array.isArray(b.answers)){
      const entries=Object.entries(b.answers);if(entries.length>20||entries.some(([id,x])=>id.length>100||typeof x!=="string"||x.length>500))return errorResponse("Nederīgas atbildes.",400);
      const {data,error}=await supabase.rpc("learning_path_v2_submit",{p_attempt_id:b.attemptId,p_round:b.round,p_answers:b.answers});
      if(error){const status=errorFor(error.message);return errorResponse(status===409?"Pārbaudes sesija beigusies. Sāc tēmu no jauna.":status===400?"Pārbaudei ir nederīgas vai nepilnīgas atbildes.":"Neizdevās pārbaudīt atbildes.",status);}
      return Response.json(data,{headers});
    }
    return errorResponse("Nederīgi pārbaudes dati.",400);
  }catch(error){return apiErrorResponse(error,"Neizdevās pārbaudīt atbildes.");}
}
