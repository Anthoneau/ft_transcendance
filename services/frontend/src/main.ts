

import {sendLoginData} from './login.js'
import {sendRegisterData} from './subscribe.js'
import {checktoken} from './token.js'
import {logout} from './logout.js'

class Router {
  private currentRoute: string = 'home';
  private appElement: HTMLElement | null;

  constructor() {
    this.appElement = document.getElementById('app');
    this.init();
  }

  private init(): void {
    window.addEventListener('popstate', () => this.handleRoute());
    document.addEventListener('click', (e) => this.handleClick(e));
    this.handleRoute();
  }

  private handleClick(e: Event): void {
    const target = e.target as HTMLElement;
    const routeButton = target.closest('[data-route]') as HTMLElement;
    
    if (routeButton) {
      e.preventDefault();
      const route = routeButton.getAttribute('data-route');
      if (route) {
        this.navigate(route);
      }
    }
  }

  public async navigate(route: string) {
    this.currentRoute = route;
    window.history.pushState({ route }, '', `/${route}`);
    this.handleRoute();
  }

  private async handleRoute(): Promise<void> {
    var route = window.location.pathname.slice(1) || 'home';
    //check the validity of the jwt 
    if ( (route !== "login" && route !== "subscribe") && (await checktoken() == false)) {
        console.warn("User not logged → redirecting to login");
        route = "login";
    }
    this.currentRoute = route;
    await this.loadTemplate(route);
  }

  private async loadTemplate(route: string): Promise<void> {
    if (!this.appElement) return;

    try {
      const response = await fetch(`/src/templates/${route}.html`);
      if (!response.ok) throw new Error(`Template not found: ${route}`);
      
      const html = await response.text();
      this.appElement.innerHTML = html;
      this.attachEventListeners();
    } catch (error) {
      console.error('Error loading template:', error);
      if (route !== 'home') {
        this.navigate('home');
      }
    }
  }

  private attachEventListeners(): void {
    const loginForm: HTMLFormElement = document.getElementById('loginForm') as HTMLFormElement;
    if (loginForm) {
      loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(loginForm);
        const data = {
          email: formData.get('email'),
          password: formData.get('password')
        };
        console.log('Login data', formData);
        console.log('Login data', data);
        const loginMessage: {error?: string} = await sendLoginData(data)
        const login_message = document.getElementById("login_message") as HTMLDivElement;
        const emailVerificationPopup = document.getElementById("emailVerificationPopup") as HTMLDivElement;
        if (loginMessage?.error){
          console.log("show error");
            login_message.textContent = loginMessage.error;
            login_message.classList.remove("hidden");
        } else {
          console.log("popup for two fa")
          emailVerificationPopup.classList.remove("hidden");
          emailVerificationPopup.classList.add("flex");
          const verificationForm: HTMLFormElement = document.getElementById('verificationForm') as HTMLFormElement;
          verificationForm.addEventListener("submit", (e) =>{
            e.preventDefault;
          })
          // this.navigate('game');
        }
      });
    }

    const subscribeForm: HTMLFormElement = document.getElementById('subscribeForm') as HTMLFormElement;
    if (subscribeForm) {
      subscribeForm.addEventListener('submit', async(e) => {
        e.preventDefault();
        const formData = new FormData(subscribeForm);
        const data = {
          username: formData.get('username'),
          email: formData.get('email'),
          password: formData.get('password'),
          confirmPassword: formData.get('confirmPassword')
        };
       
        console.log('Subscribe data', data);
        const subscribeMessage = await sendRegisterData(data);
        const subscribe_message = document.getElementById("subscribe_message") as HTMLDivElement;
         if (subscribeMessage?.error){
          console.log("show error");
            subscribe_message.textContent = subscribeMessage.error;
            subscribe_message.classList.remove("hidden");
        } else {
          this.navigate('login');
        }
      });
    }
    const logoutButton: HTMLButtonElement = document.getElementById('logout') as HTMLButtonElement;
    if (logoutButton){
      logoutButton.addEventListener('click', async (e)=>{
          await logout();
          this.navigate('home');
      })
    }
  }
}

const router = new Router();
console.log('Transcendence SPA initialized');
