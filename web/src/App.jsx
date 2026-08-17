import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import AdminLayout from './components/AdminLayout';

// 公共页
import Home from './pages/Home';
import About from './pages/About';
import Stats from './pages/Stats';
import Genealogy from './pages/Genealogy';
import Persons from './pages/Persons';
import PersonDetail from './pages/PersonDetail';
import Generations from './pages/Generations';
import Branches from './pages/Branches';
import Events from './pages/Events';
import EventDetail from './pages/EventDetail';
import Timeline from './pages/Timeline';
import Maps from './pages/Maps';
import Migration from './pages/Migration';
import Memorials from './pages/Memorials';
import MemorialDetail from './pages/MemorialDetail';
import Cemeteries from './pages/Cemeteries';
import Photos from './pages/Photos';
import Documents from './pages/Documents';
import Stories from './pages/Stories';
import StoryDetail from './pages/StoryDetail';
import OralHistories from './pages/OralHistories';
import Culture from './pages/Culture';
import Houses from './pages/Houses';
import Objects from './pages/Objects';
import Search from './pages/Search';
import Login from './pages/Login';
import Register from './pages/Register';
import Me from './pages/Me';

// 管理页
import AdminDashboard from './pages/admin/Dashboard';
import AdminPersons from './pages/admin/Persons';
import AdminPersonEdit from './pages/admin/PersonEdit';
import AdminRelations from './pages/admin/Relations';
import AdminGenerations from './pages/admin/Generations';
import AdminBranches from './pages/admin/Branches';
import AdminEvents from './pages/admin/Events';
import AdminStories from './pages/admin/Stories';
import AdminMigrations from './pages/admin/Migrations';
import AdminMemorials from './pages/admin/Memorials';
import AdminCemeteries from './pages/admin/Cemeteries';
import AdminPhotos from './pages/admin/Photos';
import AdminImport from './pages/admin/Import';
import AdminUsers from './pages/admin/Users';
import AdminRevisions from './pages/admin/Revisions';
import AdminSubmissions from './pages/admin/Submissions';
import AdminSettings from './pages/admin/Settings';

export default function App() {
  return (
    <Routes>
      {/* 前台 */}
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/stats" element={<Stats />} />
        <Route path="/genealogy" element={<Genealogy />} />
        <Route path="/persons" element={<Persons />} />
        <Route path="/persons/:id" element={<PersonDetail />} />
        <Route path="/generations" element={<Generations />} />
        <Route path="/branches" element={<Branches />} />
        <Route path="/events" element={<Events />} />
        <Route path="/events/:id" element={<EventDetail />} />
        <Route path="/timeline" element={<Timeline />} />
        <Route path="/map" element={<Maps />} />
        <Route path="/migration" element={<Migration />} />
        <Route path="/memorials" element={<Memorials />} />
        <Route path="/memorials/:id" element={<MemorialDetail />} />
        <Route path="/cemeteries" element={<Cemeteries />} />
        <Route path="/photos" element={<Photos />} />
        <Route path="/documents" element={<Documents />} />
        <Route path="/stories" element={<Stories />} />
        <Route path="/stories/:id" element={<StoryDetail />} />
        <Route path="/oral-histories" element={<OralHistories />} />
        <Route path="/culture" element={<Culture />} />
        <Route path="/houses" element={<Houses />} />
        <Route path="/objects" element={<Objects />} />
        <Route path="/search" element={<Search />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/me" element={<Me />} />
      </Route>

      {/* 后台 */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="persons" element={<AdminPersons />} />
        <Route path="persons/new" element={<AdminPersonEdit />} />
        <Route path="persons/:id/edit" element={<AdminPersonEdit />} />
        <Route path="relations" element={<AdminRelations />} />
        <Route path="generations" element={<AdminGenerations />} />
        <Route path="branches" element={<AdminBranches />} />
        <Route path="events" element={<AdminEvents />} />
        <Route path="stories" element={<AdminStories />} />
        <Route path="migrations" element={<AdminMigrations />} />
        <Route path="memorials" element={<AdminMemorials />} />
        <Route path="cemeteries" element={<AdminCemeteries />} />
        <Route path="photos" element={<AdminPhotos />} />
        <Route path="import" element={<AdminImport />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="revisions" element={<AdminRevisions />} />
        <Route path="submissions" element={<AdminSubmissions />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>
    </Routes>
  );
}
