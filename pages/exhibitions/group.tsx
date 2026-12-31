import { NavigationLayout } from "../../components/layouts/NavigationLayout";
import { ExhibitionKind } from "../../generated/graphql";
import { buildGetStaticProps } from "../../lib/urql";
import ExhibitionsIndexPage, {
  DEFAULT_FILTERS,
  EXHIBITIONS_INDEX_QUERY,
} from "../exhibitions";

const variables = { ...DEFAULT_FILTERS, kind: ExhibitionKind.Group };

export default function GroupExhibitionsPage() {
  return <ExhibitionsIndexPage variables={variables} />;
}

GroupExhibitionsPage.getLayout = NavigationLayout;

export const getStaticProps = buildGetStaticProps(() => [
  EXHIBITIONS_INDEX_QUERY,
  variables,
]);
