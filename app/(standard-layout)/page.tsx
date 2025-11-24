import { getCurrentUserFull } from "@/lib/current-user";
import CreatePost from "./_components/create-post";
import WhoToFollow from "./_components/who-to-follow";
import { getPosts } from "../actions/post.action";
import PostCard from "./_components/post-card";

export default async function Home() {
  const user = await getCurrentUserFull();

  const posts = await getPosts();
  return (
    <div className="grid grid-cols-1 lg:grid-cols-10 gap-6">
      <div className="lg:col-span-6">
        {user ? <CreatePost userInfo={user} /> : null }

        <div className="space-y-6">
          {user && posts.map((post) => (
            <PostCard key={post.id} post={post} userId={user.id} />
          ))}
        </div>
      </div>

      <div className="hidden lg:block lg:col-span-4 sticky top-20">
        <WhoToFollow />
      </div>
    </div>
  );
}
