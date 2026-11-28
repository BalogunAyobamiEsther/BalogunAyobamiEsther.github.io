
document.addEventListener("DOMContentLoaded", () => {
  const menuToggle=document.querySelector(".menu-toggle");
  const navLinks=document.querySelector(".nav-links");
  const navigationItems=document.querySelectorAll(".nav-links a");
  if(menuToggle&&navLinks){
    menuToggle.addEventListener("click",()=>{
      const open=navLinks.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded",String(open));
      menuToggle.setAttribute("aria-label",open?"Close navigation":"Open navigation");
    });
    navigationItems.forEach(link=>link.addEventListener("click",()=>{
      navLinks.classList.remove("open");
      menuToggle.setAttribute("aria-expanded","false");
      menuToggle.setAttribute("aria-label","Open navigation");
    }));
    document.addEventListener("click",event=>{
      if(!menuToggle.contains(event.target)&&!navLinks.contains(event.target)){
        navLinks.classList.remove("open");menuToggle.setAttribute("aria-expanded","false");
      }
    });
  }
  // Set the current page's navigation state across all pages.
  const page=location.pathname.split("/").pop()||"index.html";
  navigationItems.forEach(link=>{
    const href=link.getAttribute("href")||"";
    const active=(page==="index.html"&&href==="index.html")||href===page;
    link.classList.toggle("active",active);
    if(active)link.setAttribute("aria-current","page");else link.removeAttribute("aria-current");
  });
  // Filterable featured projects, with aria-pressed state.
  const filterButtons=document.querySelectorAll(".filter-btn");
  const projectCards=document.querySelectorAll(".project-card");
  filterButtons.forEach(button=>button.addEventListener("click",()=>{
    const filter=button.dataset.filter;
    filterButtons.forEach(btn=>{btn.classList.remove("active");btn.setAttribute("aria-pressed","false");});
    button.classList.add("active");button.setAttribute("aria-pressed","true");
    projectCards.forEach(card=>card.hidden=!(filter==="all"||card.dataset.category===filter));
  }));
  // Reveal content on scroll; graceful fallback if IntersectionObserver unavailable.
  const revealElements=document.querySelectorAll(".reveal");
  const reduceMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(!reduceMotion&&"IntersectionObserver" in window){
    const observer=new IntersectionObserver((entries,obs)=>{
      entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("visible");obs.unobserve(entry.target);}});
    },{threshold:.12,rootMargin:"0px 0px -35px 0px"});
    revealElements.forEach(el=>observer.observe(el));
  }else revealElements.forEach(el=>el.classList.add("visible"));
  // Home page hero role rotation; stops for reduced-motion preference.
  const rotator=document.querySelector(".role-rotator");
  if(rotator&&!reduceMotion){
    const roles=(rotator.dataset.roles||"").split("|").filter(Boolean);let index=0;
    if(roles.length>1)setInterval(()=>{rotator.style.opacity="0";rotator.style.transform="translateY(4px)";
      setTimeout(()=>{index=(index+1)%roles.length;rotator.textContent=roles[index];rotator.style.opacity="1";rotator.style.transform="translateY(0)";},230);
    },3000);
  }
  // Scroll-to-top utility.
  const topButton=document.querySelector(".back-to-top");
  if(topButton){
    const update=()=>topButton.classList.toggle("visible",window.scrollY>420);
    window.addEventListener("scroll",update,{passive:true});update();
    topButton.addEventListener("click",()=>window.scrollTo({top:0,behavior:reduceMotion?"auto":"smooth"}));
  }

  // Subtle cursor/touch background glow and tap ripple. Portrait interactions are intentionally ignored.
  const portraitZone=document.querySelector('.portrait-frame');
  const pointerGlow=(x,y)=>{document.documentElement.style.setProperty('--pointer-x',x+'px');document.documentElement.style.setProperty('--pointer-y',y+'px');};
  document.addEventListener('pointermove',event=>{
    if(portraitZone&&portraitZone.contains(event.target)) return;
    pointerGlow(event.clientX,event.clientY);
  },{passive:true});
  const makeRipple=(event)=>{
    if(portraitZone&&portraitZone.contains(event.target)) return;
    pointerGlow(event.clientX,event.clientY);
    if(reduceMotion) return;
    const ripple=document.createElement('span');ripple.className='interactive-ripple';
    ripple.style.left=event.clientX+'px';ripple.style.top=event.clientY+'px';document.body.appendChild(ripple);
    ripple.addEventListener('animationend',()=>ripple.remove(),{once:true});
  };
  // Pointer down covers mouse clicks and touch taps, anywhere outside the portrait.
  document.addEventListener('pointerdown',makeRipple,{passive:true});

  document.querySelectorAll(".current-year").forEach(el=>el.textContent=new Date().getFullYear());
  // Homepage scrollspy: highlight the navigation item matching the visible homepage section.
  if(page==="index.html"){
    const sectionNavMap={
      home:"index.html",
      about:"about.html",
      research:"research.html",
      projects:"projects.html",
      journey:"journey.html",
      writing:"blog.html",
      teaching:"speaking.html",
      contact:"contact.html"
    };
    const homeSections=document.querySelectorAll("main section[id]");
    if("IntersectionObserver" in window&&homeSections.length){
      const homeObserver=new IntersectionObserver(entries=>{
        entries.forEach(entry=>{
          if(!entry.isIntersecting)return;
          const targetHref=sectionNavMap[entry.target.id];
          if(!targetHref)return;
          navigationItems.forEach(link=>{
            const isCurrent=link.getAttribute("href")===targetHref;
            link.classList.toggle("active",isCurrent);
            if(isCurrent)link.setAttribute("aria-current","location");
            else link.removeAttribute("aria-current");
          });
        });
      },{rootMargin:"-28% 0px -62% 0px"});
      homeSections.forEach(section=>homeObserver.observe(section));
    }
  }
});

