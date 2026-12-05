import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import type { SyncAdapter } from "./sync-engine";

export function cloudStateAdapter(userId: string): SyncAdapter {
  return {
    async list() {
      // Paginate: a long history can exceed the Data API's default 1,000-row limit.
      const rows = [];
      for (let offset = 0; ; offset += 500) {
        const { data, error } = await supabase.from("app_state")
          .select("key,value,deleted,revision").eq("user_id", userId).order("key").range(offset, offset + 499);
        if (error) throw error;
        rows.push(...data);
        if (data.length < 500) return rows;
      }
    },
    async save(key, edit) {
      const { data, error } = await supabase.rpc("save_app_state", {
        p_key: key, p_value: edit.value as Json, p_deleted: edit.deleted, p_revision: edit.revision,
      });
      if (error) throw error;
      return data?.[0] ?? null;
    },
  };
}