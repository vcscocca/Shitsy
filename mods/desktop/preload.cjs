const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('Bitsy2Files',{open:()=>ipcRenderer.invoke('bitsy2:open'),save:(raw,as)=>ipcRenderer.invoke('bitsy2:save',raw,!!as),detach:()=>ipcRenderer.invoke('bitsy2:detach'),packageWindows:payload=>ipcRenderer.invoke('shitsy:package',payload)});
