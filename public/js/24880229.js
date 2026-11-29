const SUPABASE_URL = "https://ibvckodduyalrukzleqc.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_Vbw-iMipzx-gU4iEUa6Wkg_7BLnZgEX";

const { createClient } = supabase;
const client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

function renderView(templateId, viewId, data) {
    let source = document.querySelector(`#${templateId}`).innerHTML;
    let template = Handlebars.compile(source);
    document.querySelector(`#${viewId}`).innerHTML = template({ data });
}