import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { HttpClient } from '@angular/common/http';
import { App } from './app/app';
import { provideHttpClient } from '@angular/common/http';
import { provideNgxMask } from 'ngx-mask';



bootstrapApplication(App,{
providers: [
    provideHttpClient(),
    provideNgxMask()
]
});
   
