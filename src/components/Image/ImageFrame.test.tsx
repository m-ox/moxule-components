import {act,render} from '@testing-library/react';
import {ImageFrame} from './ImageFrame';
beforeEach(()=>{vi.useFakeTimers();});
afterEach(()=>{vi.restoreAllMocks();vi.unstubAllGlobals();vi.useRealTimers();});
function measurements(){
 vi.spyOn(HTMLElement.prototype,'getBoundingClientRect').mockImplementation(function(this:HTMLElement){
  const content=this.classList.contains('mx-image-resize-content')?this.firstElementChild:this.querySelector('[data-height]');
  return {height:Number((content as HTMLElement)?.dataset.height??0)} as DOMRect;
 });
 vi.stubGlobal('requestAnimationFrame',(callback:FrameRequestCallback)=>setTimeout(()=>callback(0),16));
 vi.stubGlobal('cancelAnimationFrame',(id:number)=>clearTimeout(id));
}
it('holds the previous loading height before resizing to the image and releases the measured height afterward',()=>{
 measurements();const view=render(<ImageFrame><span data-height="120"/></ImageFrame>);
 const frame=view.container.firstElementChild as HTMLElement;expect(frame.style.height).toBe('');
 view.rerender(<ImageFrame><span data-height="300"/></ImageFrame>);
 expect(frame.style.height).toBe('120px');
 act(()=>vi.advanceTimersByTime(16));expect(frame.style.height).toBe('300px');
 act(()=>vi.advanceTimersByTime(281));expect(frame.style.height).toBe('');expect(frame).not.toHaveAttribute('data-mx-resizing');
});
it('keeps fixed thumbnails and reduced-motion users free of height animation',()=>{
 measurements();vi.spyOn(window,'matchMedia').mockReturnValue({matches:true} as MediaQueryList);
 const view=render(<ImageFrame><span data-height="120"/></ImageFrame>);
 view.rerender(<ImageFrame><span data-height="300"/></ImageFrame>);expect((view.container.firstElementChild as HTMLElement).style.height).toBe('');
 view.rerender(<ImageFrame animate={false}><span data-height="80"/></ImageFrame>);expect(view.container.firstElementChild).toHaveAttribute('data-mx-fixed');
});
