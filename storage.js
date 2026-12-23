const KEY='shopping_v1';
export async function load(){return (await chrome.storage.local.get(KEY))[KEY]||[];}
export async function store(items){await chrome.storage.local.set({[KEY]:items});}
