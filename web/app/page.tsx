import Link from 'next/link'
import Loading from '@/app/components/base/loading-square'
import '@ant-design/v5-patch-for-react-19';
import "./globals.css";
const Home = async () => {
  return (
    <div className="flex flex-col justify-center min-h-screen py-12 sm:px-6 lg:px-8">

      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Loading/>
        <div className="mt-10 text-center">
          <Link href='/auth/login'>🚀</Link>
        </div>
      </div>
    </div>
  )
}

export default Home
