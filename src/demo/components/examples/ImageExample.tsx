import {Card,Image,ImagePlaceholder,Section} from '../../../index';
import picture from '../../assets/user.png';
export function ImageExample(){
 return <Section title="Image loading" headingLevel="h2" headingProps={{className:'mx-demo-section-title'}}>
  <div className="mx-demo-controls-grid">
   <Card><h3>Decode and reveal</h3><Image src={picture} alt="Example portrait" width={240} height={240} loading="lazy" placeholder/><p>A skeleton reserves space until decoding completes.</p></Card>
   <Card><h3>While fetching</h3><ImagePlaceholder aspectRatio={1} style={{maxWidth:240}}/><p>Use the same placeholder for privately fetched image sources.</p></Card>
  </div>
 </Section>;
}
