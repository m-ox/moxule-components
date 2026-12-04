import {useEffect} from 'react';
import {fireEvent,render,screen} from '@testing-library/react';
import {Markdown,MarkdownImageProvider} from './Markdown';
import {MarkdownEditor} from './MarkdownEditor';
it('preserves optional single line breaks while leaving code literal',()=>{
 const {container}=render(<Markdown preserveLineBreaks>{'Line one\nLine two\n\n```\ncode\nline\n```'}</Markdown>);
 expect(container.querySelectorAll('br')).toHaveLength(1);expect(container.querySelector('code')).toHaveTextContent('code line');
});
it('uses a compact reversible preview toggle with content first in native tab order',()=>{
 render(<MarkdownEditor compact textareaFirst showHint={false} showStatus={false} downloadFileName={false} defaultValue={'- [ ] Eggs\n- [x] Milk'}/>);
 const input=screen.getByRole('textbox'),toolbar=screen.getByRole('toolbar');
 expect(input.compareDocumentPosition(toolbar)&Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
 fireEvent.click(screen.getByRole('button',{name:'Switch to preview'}));
 const preview=screen.getByRole('region',{name:'Markdown preview'});
 expect(preview.querySelectorAll('.task-list-item')).toHaveLength(2);
 fireEvent.click(screen.getByRole('button',{name:'Switch to write'}));expect(screen.getByRole('textbox')).toHaveValue('- [ ] Eggs\n- [x] Milk');
});
it('lets applications render private images throughout Markdown and editor previews',()=>{
 const renderImage=({src,alt}:{src?:string;alt?:string})=><span data-testid="private-image">{src}:{alt}</span>;
 render(<MarkdownImageProvider renderImage={renderImage}><MarkdownEditor defaultValue="![Photo](/api/attachments/example)"/></MarkdownImageProvider>);
 fireEvent.click(screen.getByRole('button',{name:'Preview'}));
 expect(screen.getByTestId('private-image')).toHaveTextContent('/api/attachments/example:Photo');
});

it('keeps image components mounted during parent and provider rerenders',()=>{
 let mounts=0,unmounts=0;
 function Picture({src,alt}:{src?:string;alt?:string}) {
  useEffect(()=>{mounts++;return()=>{unmounts++;};},[]);
  return <img src={src} alt={alt}/>;
 }
 const view=()=> <MarkdownImageProvider renderImage={props=><Picture {...props}/>}><Markdown>{'![Picture](/api/attachments/same)'}</Markdown></MarkdownImageProvider>;
 const result=render(view());const original=screen.getByRole('img',{name:'Picture'});
 result.rerender(view());result.rerender(view());
 expect(screen.getByRole('img',{name:'Picture'})).toBe(original);expect(mounts).toBe(1);expect(unmounts).toBe(0);
 result.unmount();expect(unmounts).toBe(1);
});
