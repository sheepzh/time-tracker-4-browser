import { ContentContainer } from '@app/Layout/Content'
import { type FunctionalComponent } from "vue"
import Description from "./Description"

const About: FunctionalComponent<{}> = () => (
    <ContentContainer>
        <Description />
    </ContentContainer>
)
About.displayName = 'About'

export default About