import Author from "@/app/types/author"
import StyleProfile from "@/app/types/style_profile"
import FeatureTable from "./FeatureTable"

interface AuthorShowProps {
  author: Author
}

const formatDate = (isoDate: string) =>
  new Date(isoDate).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })

const ProfileSection = ({ profile, isLatest }: { profile: StyleProfile; isLatest: boolean }) => (
  <article className="flex flex-col gap-4">
    <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1 rounded-lg border border-black bg-white px-4 py-3 text-black">
      <h3 className="text-lg">
        Style Profile #{profile.id}
        {isLatest && (
          <span className="ml-2 rounded-full bg-red-800 px-2 py-0.5 align-middle text-xs text-white">Latest</span>
        )}
      </h3>
      <dl className="flex flex-wrap gap-x-6 gap-y-1 font-normal">
        <div className="flex gap-1">
          <dt className="font-bold">Computed:</dt>
          <dd>
            <time dateTime={profile.computed_at}>{formatDate(profile.computed_at)}</time>
          </dd>
        </div>
        <div className="flex gap-1">
          <dt className="font-bold">Documents used:</dt>
          <dd>{profile.num_documents_used}</dd>
        </div>
        <div className="flex gap-1">
          <dt className="font-bold">Model:</dt>
          <dd>{profile.model_version}</dd>
        </div>
      </dl>
    </div>
    {profile.features.length ? (
      profile.features.map((feature) => <FeatureTable key={feature.id} feature={feature} />)
    ) : (
      <p className="rounded-lg border border-black bg-white px-4 py-3 font-normal text-black">
        This profile has no features yet.
      </p>
    )}
  </article>
)

const AuthorShow = ({ author }: AuthorShowProps) => {
  const profiles = [...author.style_profiles].sort(
    (a, b) => new Date(b.computed_at).getTime() - new Date(a.computed_at).getTime()
  )

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 pb-10">
      <header className="rounded-lg border border-black bg-white p-6 text-black">
        <h2 className="text-2xl">{author.name}</h2>
        <p className="mt-1 font-normal">
          <span className="font-bold">Age:</span> {author.author_metadata.age}
        </p>
        <p className="mt-2 font-normal">{author.author_metadata.bio}</p>
      </header>

      {profiles.length ? (
        profiles.map((profile, index) => (
          <ProfileSection key={profile.id} profile={profile} isLatest={index === 0 && profiles.length > 1} />
        ))
      ) : (
        <p className="rounded-lg border border-black bg-white px-4 py-3 font-normal text-black">
          No style profile has been generated for this author yet.
        </p>
      )}
    </div>
  )
}

export default AuthorShow
