import { redirect } from "next/navigation";

// 明济落地页即 /mingji;根路径重定向过去。
export default function Home() {
  redirect("/mingji");
}
